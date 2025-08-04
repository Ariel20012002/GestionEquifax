import { Component, Injectable, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ScoreI, CalificadorI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Component({
  selector: 'app-score',
  templateUrl: './score.component.html',
  styleUrl: './score.component.css'
})

@Injectable({
  providedIn: 'root',
})

export class ScoreComponent implements OnInit {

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
  Menu: ResultadoMenuI[] = this.permisos.menu;

  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'score';
  }) as ResultadoMenuI; 

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false; 

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Score',
    'Calificador',
    'Score Incompleto',
    'Calificador Incompleto',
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
  ListaScore: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaScore = [];
      this.FraccionDatos = 0;
    }

    this.ListaScore = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetScoreFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaScore = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaScore.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaScore.length;
            this.FraccionarValores(this.ListaScore, this.ConstanteFraccion);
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
    if (this.itemBusqueda.value === 'Score') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Calificador') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Score Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Calificador Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaScore = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetScoreFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaScore = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaScore.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaScore.length;
            this.FraccionarValores(this.ListaScore, this.ConstanteFraccion);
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

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  CalificadorList: CalificadorI[] = [];
  ModoCalificador: Number = 0;
  ListarCalificador() {
    this.api
      .GetCalificadorFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.CalificadorList = tracks['data'];
        })
      )
    .subscribe();
  }

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ScoreForms = new FormGroup({
    sco_id: new FormControl(0, Validators.required),
    calif_id: new FormControl('', Validators.required),
    sco_score: new FormControl('', Validators.required),
    sco_fecha_act: new FormControl(this.Fechas.fecha()),
    sco_fecha_desact: new FormControl(this.Fechas.fecha()),
    sco_fecha_in: new FormControl(this.Fechas.fecha()),
    sco_fecha_up: new FormControl(this.Fechas.fecha()),
    sco_esactivo: new FormControl(true),
  });

  ResetScoreForms() {
    this.ScoreForms.reset({
      sco_id: 0,
      calif_id: '',
      sco_score: '',
      sco_fecha_act: this.Fechas.fecha(),
      sco_fecha_desact: this.Fechas.fecha(),
      sco_fecha_in: this.Fechas.fecha(),
      sco_fecha_up: this.Fechas.fecha(),
      sco_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.ScoreForms.get('sco_id')?.disable();
      this.ScoreForms.get('calif_id')?.disable();
      this.ScoreForms.get('sco_score')?.disable();
      this.ScoreForms.get('sco_fecha_act')?.disable();
      this.ScoreForms.get('sco_fecha_desact')?.disable();
      this.ScoreForms.get('sco_fecha_in')?.disable();
      this.ScoreForms.get('sco_fecha_up')?.disable();
      this.ScoreForms.get('sco_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.ScoreForms.get('sco_id')?.enable();
      this.ScoreForms.get('calif_id')?.enable();
      this.ScoreForms.get('sco_score')?.enable();
      this.ScoreForms.get('sco_fecha_act')?.enable();
      this.ScoreForms.get('sco_fecha_desact')?.enable();
      this.ScoreForms.get('sco_fecha_in')?.enable();
      this.ScoreForms.get('sco_fecha_up')?.enable();
      this.ScoreForms.get('sco_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.ScoreForms.get('calif_id')?.enable();
      this.ScoreForms.get('sco_score')?.enable();
      this.ScoreForms.get('sco_esactivo')?.enable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    datos.calif_id = Number(datos.calif_id);
    datos.sco_esactivo = datos.sco_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutScore(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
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
        .PostScore(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
            } else {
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
  ActualizaEstado(elemento: ScoreI) {
    elemento.sco_esactivo = (elemento.sco_esactivo == '1' ? 0 : 1).toString();
    this.api.PutScore(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: ScoreI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.sco_esactivo = '3';
        this.api.PutScore(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ListarCalificador();
    this.ScoreForms.patchValue({
      sco_id: datos.sco_id,
      calif_id: datos.calif_id,
      sco_score: datos.sco_score,
      sco_fecha_act: this.Fechas.fechaFormato(datos.sco_fecha_act),
      sco_fecha_desact: this.Fechas.fechaFormato(datos.sco_fecha_desact),
      sco_fecha_in: this.Fechas.fechaFormato(datos.sco_fecha_in),
      sco_fecha_up: this.Fechas.fechaFormato(datos.sco_fecha_up),
      sco_esactivo: datos.sco_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.CalificadorList = [];
    this.ResetScoreForms();
    /************ variables de Contenido ********** */
    this.loading = false;

    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');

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
    const ThScore = document.getElementById(
      'ThScore'
    ) as HTMLInputElement;
    const ThCalificador = document.getElementById(
      'ThCalificador'
    ) as HTMLInputElement;

    ThScore.style.color = '';
    ThCalificador.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
  
  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    
    const ThScore = document.getElementById(
      'ThScore'
    ) as HTMLInputElement;

    const ThCalificador = document.getElementById(
      'ThCalificador'
    ) as HTMLInputElement;
    
    if (this.FirltroPor === 'Calificador') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaScore.filter((elemento) => {
          return elemento.calif_calificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThCalificador.style.color = 'red';
      } else {
        ThCalificador.style.color = '';
      }
    }

    if (this.FirltroPor === 'Score') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaScore.filter((elemento) => {
          return elemento.sco_score.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThScore.style.color = 'red';
      } else {
        ThScore.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThCalificador = document.getElementById(
      'ThCalificador'
    ) as HTMLInputElement;
    const ThScore = document.getElementById(
      'ThScore'
    ) as HTMLInputElement;
    ThCalificador.style.color = '';
    ThScore.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
