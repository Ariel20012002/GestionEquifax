import { Component, OnInit, Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import { CalificadorI } from 'src/app/Modelos/response.interface';

@Component({
  selector: 'app-calificador',
  templateUrl: './calificador.component.html',
  styleUrl: './calificador.component.css'
})

export class CalificadorComponent implements OnInit {
  
  constructor(
    private api: ApiService, 
    private alerta: Alertas, 
    public Fechas: Fechas
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'calificador';
  }) as ResultadoMenuI;
  
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Descripción',
    'Descripción Incompleta',
    'Estado',
  ];

  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }

  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(
      this.txtBusqueda.value!.toUpperCase()
    );
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaCalificador: CalificadorI[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaCalificador = [];
      this.FraccionDatos = 0;
    }

    this.ListaCalificador = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetCalificadorFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaCalificador = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCalificador.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCalificador.length;
            this.FraccionarValores(
              this.ListaCalificador,
              this.ConstanteFraccion
            );
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Descripción') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Descripción Incompleta') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number){
    this.ListaCalificador = [];
    this.loading = true;

    this.api
      .GetCalificadorFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaCalificador = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaCalificador.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaCalificador.length;
            this.FraccionarValores(
              this.ListaCalificador,
              this.ConstanteFraccion
            );
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  CalificadorForms = new FormGroup({
    calif_id: new FormControl(0, Validators.required),
    calif_calificacion: new FormControl('', Validators.required),
    calif_descripcion: new FormControl(''),
    calif_fecha_act: new FormControl(this.Fechas.fecha()),
    calif_fecha_desact: new FormControl(this.Fechas.fecha()),
    calif_fecha_in: new FormControl(this.Fechas.fecha()),
    calif_fecha_up: new FormControl(this.Fechas.fecha()),
    calif_esactivo: new FormControl(true),
  });  

  ResetCalificadorForms() {
    this.CalificadorForms.reset({
      calif_id: 0,
      calif_calificacion: '',
      calif_descripcion: '',
      calif_fecha_act: this.Fechas.fecha(),
      calif_fecha_desact: this.Fechas.fecha(),
      calif_fecha_in: this.Fechas.fecha(),
      calif_fecha_up: this.Fechas.fecha(),
      calif_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if(num === 0) { //inactivos
      this.CalificadorForms.get('calif_id')?.disable()
      this.CalificadorForms.get('calif_calificacion')?.disable()
      this.CalificadorForms.get('calif_descripcion')?.disable()
      this.CalificadorForms.get('calif_fecha_act')?.disable()
      this.CalificadorForms.get('calif_fecha_desact')?.disable()
      this.CalificadorForms.get('calif_fecha_in')?.disable()
      this.CalificadorForms.get('calif_fecha_up')?.disable()
      this.CalificadorForms.get('calif_esactivo')?.disable()
    }
    if(num === 1) { //activos
      this.CalificadorForms.get('calif_id')?.enable()
      this.CalificadorForms.get('calif_calificacion')?.enable()
      this.CalificadorForms.get('calif_descripcion')?.enable()
      this.CalificadorForms.get('calif_fecha_act')?.enable()
      this.CalificadorForms.get('calif_fecha_desact')?.enable()
      this.CalificadorForms.get('calif_fecha_in')?.enable()
      this.CalificadorForms.get('calif_fecha_up')?.enable()
      this.CalificadorForms.get('calif_esactivo')?.enable()
    }
    if(num === 2) { //edicion
      this.CalificadorForms.get('calif_calificacion')?.enable()
      this.CalificadorForms.get('calif_descripcion')?.enable()
      this.CalificadorForms.get('calif_esactivo')?.enable()
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2)
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2)
      
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0)
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos:any) {
    datos.calif_esactivo = 
      datos.calif_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutCalificador(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1){
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            }
            else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
      .subscribe();
    } else {      
      this.api
        .PostCalificador(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1){
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            }
            else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
            
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: CalificadorI) {
    elemento.calif_esactivo = (
      elemento.calif_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutCalificador(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: CalificadorI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.calif_esactivo = '3';
        this.api.PutCalificador(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.CalificadorForms.patchValue({
      calif_id: datos.calif_id,
      calif_calificacion: datos.calif_calificacion,
      calif_descripcion: datos.calif_descripcion,
      calif_fecha_act: this.Fechas.fechaFormato(datos.calif_fecha_act),
      calif_fecha_desact: this.Fechas.fechaFormato(datos.calif_fecha_desact),
      calif_fecha_in: this.Fechas.fechaFormato(datos.calif_fecha_in),
      calif_fecha_up: this.Fechas.fechaFormato(datos.calif_fecha_up),
      calif_esactivo: datos.calif_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetCalificadorForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.visible = false;
    // this.FraccionDatos = 0;
    // this.DatosBienInmueble = [];
    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');
    // this.buscarPersona.patchValue('');

    this.TituloFormulario = '';

    this.ActDesControles(0);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);

  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;

    ThDescripcion.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Descripcion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaCalificador.filter((elemento) => {
          return elemento.calif_calificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThDescripcion.style.color = 'red';
      } else {
        ThDescripcion.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThDescripcion = document.getElementById(
      'ThDescripcion'
    ) as HTMLInputElement;
    ThDescripcion.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
