import { Component, OnInit, Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import { PaisI } from 'src/app/Modelos/response.interface';

@Injectable({
  providedIn: 'root',
})

@Component({
  selector: 'app-paises',
  templateUrl: './paises.component.html',
  styleUrl: './paises.component.css'
})
export class PaisesComponent implements OnInit {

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
    return elemento.men_url === 'paises';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Nombre',
    'Nombre Incompleto',
    'Codigo',
    'Codigo Incompleto',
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
  ListaPais: PaisI[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;
  
  ListarElementos(num: number) {
  this.GetBusquedaPor('');
  if (num === 1) {
    this.ListaPais = [];
    this.FraccionDatos = 0;
  }

  this.ListaPais = [];
  this.loading = true;
  let listadoObjeto:any[] = [];
  this.api
    .GetPaisFracionado(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map((tracks) => {
        this.ListaPais = tracks['data'];
        this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ListaPais.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          this.loading = false;
          this.ContadorDatosGeneral = this.ListaPais.length;
          this.FraccionarValores(
            this.ListaPais,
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
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number){
    this.ListaPais = [];
    this.loading = true;

    this.api
      .GetPaisFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaPais = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaPais.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaPais.length;
            this.FraccionarValores(
              this.ListaPais,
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
  PaisForms = new FormGroup({
    pais_id: new FormControl(0, Validators.required),
    pais_nombre: new FormControl('', Validators.required),
    pais_codigo: new FormControl('', Validators.required),
    pais_fecha_act: new FormControl(this.Fechas.fecha()),
    pais_fecha_desact: new FormControl(this.Fechas.fecha()),
    pais_fecha_in: new FormControl(this.Fechas.fecha()),
    pais_fecha_mod: new FormControl(this.Fechas.fecha()),
    pais_esactivo: new FormControl(true),
  });
  
  ResetPaisForms() {
    this.PaisForms.reset({
      pais_id: 0,
      pais_nombre: '',
      pais_codigo: '',
      pais_fecha_act: this.Fechas.fecha(),
      pais_fecha_desact: this.Fechas.fecha(),
      pais_fecha_in: this.Fechas.fecha(),
      pais_fecha_mod: this.Fechas.fecha(),
      pais_esactivo: true,
    });
  }
  
  ActDesControles(num:number){
    if(num === 0) { //inactivos
      this.PaisForms.get('pais_id')?.disable()
      this.PaisForms.get('pais_nombre')?.disable()
      this.PaisForms.get('pais_codigo')?.disable()
      this.PaisForms.get('pais_fecha_act')?.disable()
      this.PaisForms.get('pais_fecha_desact')?.disable()
      this.PaisForms.get('pais_fecha_in')?.disable()
      this.PaisForms.get('pais_fecha_mod')?.disable()
      this.PaisForms.get('pais_esactivo')?.disable()
    }
    if(num === 1) { //activos
      this.PaisForms.get('pais_id')?.enable()
      this.PaisForms.get('pais_nombre')?.enable()
      this.PaisForms.get('pais_codigo')?.enable()
      this.PaisForms.get('pais_fecha_act')?.enable()
      this.PaisForms.get('pais_fecha_desact')?.enable()
      this.PaisForms.get('pais_fecha_in')?.enable()
      this.PaisForms.get('pais_fecha_mod')?.enable()
      this.PaisForms.get('pais_esactivo')?.enable()
    }
    if(num === 2) { //edicion
      this.PaisForms.get('pais_nombre')?.enable()
      this.PaisForms.get('pais_codigo')?.enable()
      this.PaisForms.get('pais_esactivo')?.enable()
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
    datos.pais_esactivo =
    datos.pais_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutPais(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1) {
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
        .PostPais(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if(exito == 1) {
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
  ActualizaEstado(elemento: PaisI) {
    elemento.pais_esactivo = (
      elemento.pais_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutPais(elemento).subscribe((x) => this.ListarElementos(1));
  }
    
  EliminarElemento(elemento: PaisI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.pais_esactivo = '3';
        this.api.PutPais(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.PaisForms.patchValue({
      pais_id: datos.pais_id,
      pais_nombre: datos.pais_nombre,     
      pais_codigo: datos.pais_codigo,
      pais_fecha_act: this.Fechas.fechaFormato(datos.pais_fecha_act),
      pais_fecha_desact: this.Fechas.fechaFormato(datos.pais_fecha_desact),
      pais_fecha_in: this.Fechas.fechaFormato(datos.pais_fecha_in),
      pais_fecha_mod: this.Fechas.fechaFormato(datos.pais_fecha_mod),
      pais_esactivo: datos.pais_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }
  
  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetPaisForms();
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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaPais.filter((elemento) => {
          return elemento.pais_nombre.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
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
